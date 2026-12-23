---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2250行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L35 **export** fn `sealForQueries`
- L39 fn `cached`
- L50 fn `civStatics`
- L61 **export** fn `def`
- L113 fn `ownHas`
- L122 fn `turnGrants`
- L132 fn `baseDef`
- L159 fn `creatureIfMet`
- L171 fn `asTamaseed`
- L179 fn `withGodLinks`
- L200 **export** fn `godLinkKinds`
- L207 **export** fn `psychicBackDef`
- L218 fn `asSoul`
- L226 fn `withSouls`
- L246 fn `withSurvivors`
- L262 **export** fn `forbiddenDef`
- L286 **export** fn `isIgnored`
- L296 **export** fn `battleCards`
- L302 **export** fn `battleAndFields`
- L307 **export** fn `castleShields`
- L314 **export** fn `isFortified`
- L318 **export** fn `isCastleDef`
- L323 **export** fn `canSummonFromZone`
- L333 **export** fn `canChargeCard`
- L341 **export** fn `graveManaLocked`
- L347 **export** fn `zoneSummonSource`
- L367 fn `shieldCopyDef`
- L375 fn `hyperDef`
- L392 **export** fn `hyperizeCandidates`
- L410 **export** fn `manaHasAllCivs`
- L423 fn `payCivs`
- L430 fn `hasRace`
- L434 **export** fn `matchFilter`
- L444 **export** fn `matchTwinSpellSide`
- L453 fn `matchFilterImpl`
- L637 **export** fn `canTapAbility`
- L647 **export** fn `tapAbilitySources`
- L655 **export** fn `gearsOn`
- L660 **export** fn `matchFace`
- L686 **export** interface `ActiveStatic`
- L693 **export** fn `activeStatics`
- L697 fn `activeStaticsImpl`
- L720 **export** fn `abilitiesIgnored`
- L730 fn `faceUpShieldsIgnored`
- L734 fn `turnIgnored`
- L748 fn `permanentIgnores`
- L759 **export** fn `spellEffectsIgnored`
- L766 fn `namedIgnored`
- L775 **export** fn `cardLabel`
- L792 **export** fn `shieldTriggerIgnored`
- L809 **export** fn `shieldTriggerLocked`
- L817 fn `ownerMatches`
- L821 fn `appliesToCreature`
- L831 fn `mergeKeywords`
- L851 **export** fn `keywords`
- L855 fn `keywordsImpl`
- L882 **export** fn `withoutAttackLocks`
- L888 **export** fn `ignoresAttackLocks`
- L892 **export** fn `power`
- L896 fn `powerImpl`
- L922 **export** fn `foeCutCandidates`
- L926 **export** fn `breakerCount`
- L946 fn `justDiving`
- L953 **export** fn `isUntargetable`
- L968 **export** fn `cannotBeAttacked`
- L974 **export** fn `oncePerTurnCostMods`
- L995 **export** fn `effectiveCost`
- L1003 fn `effectiveCostImpl`
- L1100 fn `civFloor`
- L1105 **export** fn `evolveCount`
- L1110 fn `bestEvolveTotal`
- L1117 **export** fn `tapDiscount`
- L1123 **export** fn `usesHyperEnergy`
- L1135 **export** fn `sasageruCandidates`
- L1147 **export** fn `minimalSacrifice`
- L1162 **export** fn `playLimitReached`
- L1177 **export** fn `isAura`
- L1182 **export** fn `gearEvolutionBases`
- L1186 **export** fn `isCrossGear`
- L1191 **export** fn `isGrCard`
- L1196 **export** fn `canCross`
- L1206 **export** fn `cannotLeaveNow`
- L1217 **export** fn `cannotLose`
- L1227 **export** fn `handProtected`
- L1232 **export** fn `forcedAttackers`
- L1238 **export** fn `entryBlocked`
- L1256 **export** fn `useBlocked`
- L1276 **export** fn `freeCross`
- L1281 **export** fn `crossCost`
- L1293 **export** fn `crossPayment`
- L1303 **export** fn `playRestriction`
- L1352 **export** fn `isSummoningSick`
- L1361 **export** fn `canAttackWith`
- L1365 fn `canAttackWithImpl`
- L1388 **export** fn `attackTargets`
- L1397 fn `attackTargetsImpl`
- L1460 **export** fn `blockersFor`
- L1492 fn `wantsPermanent`
- L1496 **export** fn `targetCandidates`
- L1528 **export** fn `faceUpShieldCards`
- L1532 **export** fn `countQuantity`
- L1573 **export** fn `evalCondition`
- L1840 fn `simpleSpec`
- L1845 **export** fn `multiEvolveSpec`
- L1850 **export** fn `evolveSourceCandidates`
- L1868 fn `slotsMatch`
- L1874 **export** fn `validEvolveSources`
- L1886 **export** fn `defaultEvolveSources`
- L1914 **export** fn `evolutionBases`
- L1936 fn `matchesEvolvesFrom`
- L1945 **export** fn `canBeEvolutionSource`
- L1959 **export** fn `choosePayment`
- L1967 **export** fn `untappedPaySources`
- L1975 **export** fn `manaNumber`
- L1981 **export** fn `payMana`
- L2036 fn `assignCivs`
- L2054 **export** fn `altCost`
- L2065 fn `altCostBase`
- L2092 **export** fn `altPayment`
- L2099 fn `spellUnpayable`
- L2103 **export** fn `altPlaysOf`
- L2120 **export** fn `altUsable`
- L2136 **export** fn `canPlayAlt`
- L2144 **export** fn `fushigiCandidates`
- L2148 **export** fn `canPlay`
- L2152 fn `canPlayImpl`
- L2173 **export** fn `untappedManaCount`
- L2178 **export** fn `resolvingSpells`
- L2185 **export** fn `handCards`
- L2192 **export** fn `zoneList`
- L2196 **export** fn `isIdle`
- L2200 **export** fn `instancesIn`
- L2205 **export** fn `swapOf`
- L2214 **export** fn `attackSwapCandidates`
- L2246 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1575 · and:1577 · or:1579 · compare:1581 · attackedThisTurn:1588 · linkedWith:1590 · extraTurnNow:1596 · selfIsEvolution:1598 · summonedThisTurn:1604 · otherBrokeThisTurn:1606 · castThisTurn:1608 · turnTally:1610 · chosenDistinctNames:1628 · didNot:1632 · leftBattleThisTurn:1634 · shieldLeftThisTurn:1636 · gravePutThisTurn:1638 · enteredFreeThisTurn:1640 · nthAttackThisTurn:1642 · enteredNamedThisTurn:1644 · firstAttackThisTurn:1646 · crossed:1648 · entry:1652 · castByName:1661 · godLinked:1663 · shieldForce:1665 · selfPower:1669 · paidWithRace:1674 · hadUnderCost:1676 · godLinkCount:1678 · selfMatches:1680 · attackingPlayer:1682 · shieldAddedThisTurn:1684 · discardedThisTurn:1686 · destroyedThisTurn:1688 · attackingCreature:1690 · abareAttack:1692 · firstOwnDestroyed:1696 · selfAttacking:1698 · civsInBattle:1700 · hostAlsoGear:1712 · otherEquipped:1716 · firstOfName:1718 · gearAttached:1720 · ownPowerLargest:1724 · underHas:1728 · chosenLostBattle:1730 · leftTapped:1732 · manaMoreThanFoe:1734 · soulKinds:1736 · chosenTotalCost:1738 · otherAwokeThisTurn:1740 · goingSecond:1742 · enteredLastOwnTurn:1744 · leftByFoeEffect:1746 · ownFirstTurn:1748 · sameNameCount:1750 · battleWinsThisTurn:1754 · brokeThisAttack:1756 · brokeShieldThisTurn:1758 · selfTapped:1760 · wonBattleThisTurn:1763 · selfEnteredThisTurn:1765 · attackedWithPower:1767 · subjectEnteredFree:1771 · enteredThisTurn:1773 · hasAura:1777 · olCrossed:1781 · underCount:1785 · opponentTurn:1787 · inExtraTurn:1789 · selfUnattackedThisTurn:1791 · firstAttackOnMe:1793 · shieldsBrokenThisTurn:1795 · playedFreeThisTurn:1797 · enteredByRevolution:1801 · usedThisTurn:1803 · chosenMatches:1805 · selfEnteredByAlt:1809 · selfHyper:1812 · selfHasWeapon:1814 · selfFirstTap:1816 · selfAttackCount:1817 · selfSealed:1822 · manaPutThisTurn:1824 · selfUntappedAtStart:1826 · firstTapThisTurn:1828

