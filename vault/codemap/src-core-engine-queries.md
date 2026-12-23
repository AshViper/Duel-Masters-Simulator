---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2308行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L35 **export** fn `sealForQueries`
- L39 fn `cached`
- L50 fn `civStatics`
- L61 **export** fn `def`
- L121 fn `ownHas`
- L130 fn `turnGrants`
- L140 fn `baseDef`
- L167 fn `creatureIfMet`
- L179 fn `asTamaseed`
- L187 fn `withGodLinks`
- L208 **export** fn `godLinkKinds`
- L215 **export** fn `psychicBackDef`
- L226 fn `asSoul`
- L234 fn `withSouls`
- L254 fn `withSurvivors`
- L270 **export** fn `forbiddenDef`
- L294 **export** fn `isIgnored`
- L304 **export** fn `battleCards`
- L310 **export** fn `battleAndFields`
- L315 **export** fn `castleShields`
- L322 **export** fn `isFortified`
- L326 **export** fn `isCastleDef`
- L331 **export** fn `canSummonFromZone`
- L341 **export** fn `canChargeCard`
- L349 **export** fn `graveManaLocked`
- L355 **export** fn `zoneSummonSource`
- L375 fn `shieldCopyDef`
- L383 fn `hyperDef`
- L400 **export** fn `hyperizeCandidates`
- L418 **export** fn `manaHasAllCivs`
- L431 fn `payCivs`
- L438 fn `hasRace`
- L442 **export** fn `matchFilter`
- L452 **export** fn `matchTwinSpellSide`
- L461 fn `matchFilterImpl`
- L656 **export** fn `canTapAbility`
- L666 **export** fn `tapAbilitySources`
- L674 **export** fn `gearsOn`
- L679 **export** fn `matchFace`
- L705 **export** interface `ActiveStatic`
- L712 **export** fn `activeStatics`
- L716 fn `activeStaticsImpl`
- L739 **export** fn `abilitiesIgnored`
- L749 fn `faceUpShieldsIgnored`
- L753 fn `turnIgnored`
- L767 fn `permanentIgnores`
- L778 **export** fn `spellEffectsIgnored`
- L785 fn `namedIgnored`
- L794 **export** fn `cardLabel`
- L811 **export** fn `shieldTriggerIgnored`
- L828 **export** fn `shieldTriggerLocked`
- L836 fn `ownerMatches`
- L840 fn `appliesToCreature`
- L850 fn `mergeKeywords`
- L869 **export** fn `keywords`
- L873 fn `keywordsImpl`
- L901 **export** fn `withoutAttackLocks`
- L907 **export** fn `ignoresAttackLocks`
- L911 **export** fn `power`
- L917 fn `staticPower`
- L927 fn `powerImpl`
- L953 **export** fn `foeCutCandidates`
- L957 **export** fn `breakerCount`
- L977 fn `justDiving`
- L984 **export** fn `isUntargetable`
- L1000 **export** fn `cannotBeAttacked`
- L1006 **export** fn `oncePerTurnCostMods`
- L1027 **export** fn `effectiveCost`
- L1035 fn `effectiveCostImpl`
- L1135 fn `civFloor`
- L1140 **export** fn `evolveCount`
- L1145 fn `bestEvolveTotal`
- L1152 **export** fn `tapDiscount`
- L1158 **export** fn `usesHyperEnergy`
- L1170 **export** fn `sasageruCandidates`
- L1182 **export** fn `minimalSacrifice`
- L1197 **export** fn `playLimitReached`
- L1212 **export** fn `isAura`
- L1216 **export** fn `isCrossGear`
- L1221 **export** fn `isGrCard`
- L1226 **export** fn `canCross`
- L1236 **export** fn `openDeckTop`
- L1241 **export** fn `cannotLeaveNow`
- L1252 **export** fn `cuteness`
- L1258 **export** fn `cannotLose`
- L1268 **export** fn `handProtected`
- L1273 **export** fn `forcedAttackers`
- L1279 **export** const `sharesGraveSpellCiv`
- L1287 **export** fn `entryBlocked`
- L1307 **export** fn `useBlocked`
- L1327 **export** fn `freeCross`
- L1332 **export** fn `crossCost`
- L1345 **export** fn `crossPayment`
- L1355 **export** fn `playRestriction`
- L1404 **export** fn `isSummoningSick`
- L1413 **export** fn `canAttackWith`
- L1417 fn `canAttackWithImpl`
- L1440 **export** fn `attackTargets`
- L1449 fn `attackTargetsImpl`
- L1512 **export** fn `blockersFor`
- L1545 fn `wantsPermanent`
- L1549 **export** fn `targetCandidates`
- L1581 **export** fn `faceUpShieldCards`
- L1585 **export** fn `countQuantity`
- L1625 **export** fn `evalCondition`
- L1897 fn `simpleSpec`
- L1902 **export** fn `multiEvolveSpec`
- L1907 **export** fn `evolveSourceCandidates`
- L1925 fn `slotsMatch`
- L1931 **export** fn `validEvolveSources`
- L1943 **export** fn `defaultEvolveSources`
- L1971 **export** fn `evolutionBases`
- L1993 fn `matchesEvolvesFrom`
- L2002 **export** fn `canBeEvolutionSource`
- L2016 **export** fn `choosePayment`
- L2024 **export** fn `untappedPaySources`
- L2032 **export** fn `manaNumber`
- L2038 **export** fn `payMana`
- L2094 fn `assignCivs`
- L2112 **export** fn `altCost`
- L2123 fn `altCostBase`
- L2150 **export** fn `altPayment`
- L2157 fn `spellUnpayable`
- L2161 **export** fn `altPlaysOf`
- L2178 **export** fn `altUsable`
- L2194 **export** fn `canPlayAlt`
- L2202 **export** fn `fushigiCandidates`
- L2206 **export** fn `canPlay`
- L2210 fn `canPlayImpl`
- L2231 **export** fn `untappedManaCount`
- L2236 **export** fn `resolvingSpells`
- L2243 **export** fn `handCards`
- L2250 **export** fn `zoneList`
- L2254 **export** fn `isIdle`
- L2258 **export** fn `instancesIn`
- L2263 **export** fn `swapOf`
- L2272 **export** fn `attackSwapCandidates`
- L2304 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1627 · and:1629 · or:1631 · compare:1633 · enteredRaceThisTurn:1640 · attackedThisTurn:1642 · linkedWith:1644 · extraTurnNow:1650 · selfIsEvolution:1652 · summonedThisTurn:1658 · otherBrokeThisTurn:1660 · castThisTurn:1662 · turnTally:1664 · chosenDistinctNames:1682 · didNot:1686 · leftBattleThisTurn:1688 · shieldLeftThisTurn:1690 · gravePutThisTurn:1692 · enteredFreeThisTurn:1694 · nthAttackThisTurn:1696 · enteredNamedThisTurn:1698 · firstAttackThisTurn:1700 · crossed:1702 · entry:1706 · godLinked:1715 · shieldForce:1717 · selfPower:1721 · paidWithRace:1726 · hadUnderCost:1728 · godLinkCount:1730 · selfMatches:1732 · attackingPlayer:1734 · shieldAddedThisTurn:1736 · discardedThisTurn:1738 · destroyedThisTurn:1740 · attackingCreature:1743 · abareAttack:1745 · firstOwnDestroyed:1749 · selfAttacking:1751 · civsInBattle:1753 · hostAlsoGear:1765 · otherEquipped:1769 · firstOfName:1771 · gearAttached:1773 · ownPowerLargest:1777 · underHas:1781 · chosenLostBattle:1783 · leftTapped:1785 · manaMoreThanFoe:1787 · soulKinds:1789 · chosenTotalCost:1791 · otherAwokeThisTurn:1793 · goingSecond:1795 · enteredLastOwnTurn:1797 · leftByFoeEffect:1799 · ownFirstTurn:1801 · sameNameCount:1803 · battleWinsThisTurn:1807 · brokeThisAttack:1809 · brokeShieldThisTurn:1811 · selfTapped:1813 · wonBattleThisTurn:1816 · selfEnteredThisTurn:1818 · attackedWithPower:1820 · subjectEnteredFree:1824 · enteredThisTurn:1829 · hasAura:1833 · olCrossed:1837 · underCount:1841 · opponentTurn:1843 · inExtraTurn:1845 · selfUnattackedThisTurn:1847 · firstAttackOnMe:1849 · shieldsBrokenThisTurn:1851 · playedFreeThisTurn:1853 · enteredByRevolution:1857 · usedThisTurn:1859 · chosenMatches:1861 · selfEnteredByAlt:1866 · selfHyper:1869 · selfHasWeapon:1871 · selfFirstTap:1873 · selfAttackCount:1874 · selfSealed:1879 · manaPutThisTurn:1881 · selfUntappedAtStart:1883 · firstTapThisTurn:1885

