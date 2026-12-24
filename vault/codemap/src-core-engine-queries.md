---
tags: [codemap, generated]
generated: 2026-12-24
---
# src/core/engine/queries.ts（2342行）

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
- L442 fn `hasRace`
- L446 **export** fn `matchFilter`
- L456 **export** fn `matchTwinSpellSide`
- L465 fn `matchFilterImpl`
- L664 **export** fn `canTapAbility`
- L674 **export** fn `tapAbilitySources`
- L682 **export** fn `gearsOn`
- L687 **export** fn `matchFace`
- L713 **export** interface `ActiveStatic`
- L720 **export** fn `activeStatics`
- L724 fn `activeStaticsImpl`
- L747 **export** fn `abilitiesIgnored`
- L757 fn `faceUpShieldsIgnored`
- L761 fn `turnIgnored`
- L775 fn `permanentIgnores`
- L786 **export** fn `spellEffectsIgnored`
- L793 fn `namedIgnored`
- L802 **export** fn `cardLabel`
- L819 **export** fn `shieldTriggerIgnored`
- L836 **export** fn `shieldTriggerLocked`
- L844 fn `ownerMatches`
- L848 fn `appliesToCreature`
- L858 fn `mergeKeywords`
- L878 **export** fn `keywords`
- L882 fn `keywordsImpl`
- L910 **export** fn `withoutAttackLocks`
- L916 **export** fn `ignoresAttackLocks`
- L920 **export** fn `power`
- L926 fn `staticPower`
- L936 fn `powerImpl`
- L968 **export** fn `foeCutCandidates`
- L972 **export** fn `breakerCount`
- L993 fn `justDiving`
- L1000 **export** fn `isUntargetable`
- L1016 **export** fn `cannotBeAttacked`
- L1022 **export** fn `oncePerTurnCostMods`
- L1043 **export** fn `effectiveCost`
- L1051 fn `effectiveCostImpl`
- L1152 fn `civFloor`
- L1157 **export** fn `evolveCount`
- L1162 fn `bestEvolveTotal`
- L1169 **export** fn `tapDiscount`
- L1175 **export** fn `usesHyperEnergy`
- L1187 **export** fn `sasageruCandidates`
- L1199 **export** fn `minimalSacrifice`
- L1214 **export** fn `playLimitReached`
- L1229 **export** fn `isAura`
- L1234 **export** fn `gearEvolutionBases`
- L1238 **export** fn `isCrossGear`
- L1243 **export** fn `isGrCard`
- L1248 **export** fn `canCross`
- L1258 **export** fn `openDeckTop`
- L1263 **export** fn `cannotLeaveNow`
- L1274 **export** fn `cuteness`
- L1280 **export** fn `cannotLose`
- L1290 **export** fn `handProtected`
- L1295 **export** fn `forcedAttackers`
- L1301 **export** const `sharesGraveSpellCiv`
- L1309 **export** fn `entryBlocked`
- L1329 **export** fn `useBlocked`
- L1349 **export** fn `freeCross`
- L1354 **export** fn `crossCost`
- L1367 **export** fn `crossPayment`
- L1377 **export** fn `playRestriction`
- L1427 **export** fn `isSummoningSick`
- L1436 **export** fn `canAttackWith`
- L1440 fn `canAttackWithImpl`
- L1463 **export** fn `attackTargets`
- L1472 fn `attackTargetsImpl`
- L1535 **export** fn `blockersFor`
- L1569 fn `wantsPermanent`
- L1573 **export** fn `targetCandidates`
- L1605 **export** fn `faceUpShieldCards`
- L1609 **export** fn `countQuantity`
- L1651 **export** fn `evalCondition`
- L1931 fn `simpleSpec`
- L1936 **export** fn `multiEvolveSpec`
- L1941 **export** fn `evolveSourceCandidates`
- L1959 fn `slotsMatch`
- L1965 **export** fn `validEvolveSources`
- L1977 **export** fn `defaultEvolveSources`
- L2005 **export** fn `evolutionBases`
- L2027 fn `matchesEvolvesFrom`
- L2036 **export** fn `canBeEvolutionSource`
- L2050 **export** fn `choosePayment`
- L2058 **export** fn `untappedPaySources`
- L2066 **export** fn `manaNumber`
- L2072 **export** fn `payMana`
- L2128 fn `assignCivs`
- L2146 **export** fn `altCost`
- L2157 fn `altCostBase`
- L2184 **export** fn `altPayment`
- L2191 fn `spellUnpayable`
- L2195 **export** fn `altPlaysOf`
- L2212 **export** fn `altUsable`
- L2228 **export** fn `canPlayAlt`
- L2236 **export** fn `fushigiCandidates`
- L2240 **export** fn `canPlay`
- L2244 fn `canPlayImpl`
- L2265 **export** fn `untappedManaCount`
- L2270 **export** fn `resolvingSpells`
- L2277 **export** fn `handCards`
- L2284 **export** fn `zoneList`
- L2288 **export** fn `isIdle`
- L2292 **export** fn `instancesIn`
- L2297 **export** fn `swapOf`
- L2306 **export** fn `attackSwapCandidates`
- L2338 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1653 · and:1655 · or:1657 · compare:1659 · enteredRaceThisTurn:1666 · attackedThisTurn:1668 · linkedWith:1670 · extraTurnNow:1676 · selfIsEvolution:1678 · summonedThisTurn:1684 · otherBrokeThisTurn:1686 · castThisTurn:1688 · turnTally:1690 · chosenDistinctNames:1708 · didNot:1712 · leftBattleThisTurn:1714 · shieldLeftThisTurn:1716 · shieldBuriedThisTurn:1718 · gravePutThisTurn:1720 · enteredFreeThisTurn:1722 · nthAttackThisTurn:1724 · enteredNamedThisTurn:1726 · firstAttackThisTurn:1728 · crossed:1730 · entry:1734 · castByName:1743 · godLinked:1745 · shieldForce:1747 · selfPower:1751 · paidWithRace:1756 · hadUnderCost:1758 · godLinkCount:1760 · selfMatches:1762 · attackingPlayer:1764 · shieldAddedThisTurn:1766 · discardedThisTurn:1768 · destroyedThisTurn:1770 · attackingCreature:1773 · abareAttack:1775 · firstOwnDestroyed:1779 · selfAttacking:1781 · moreCivsThanFoe:1783 · civsInBattle:1787 · hostAlsoGear:1799 · otherEquipped:1803 · firstOfName:1805 · gearAttached:1807 · ownPowerLargest:1811 · underHas:1815 · chosenLostBattle:1817 · leftTapped:1819 · manaMoreThanFoe:1821 · soulKinds:1823 · chosenTotalCost:1825 · otherAwokeThisTurn:1827 · goingSecond:1829 · enteredLastOwnTurn:1831 · leftByFoeEffect:1833 · ownFirstTurn:1835 · sameNameCount:1837 · battleWinsThisTurn:1841 · brokeThisAttack:1843 · brokeShieldThisTurn:1845 · selfTapped:1847 · wonBattleThisTurn:1850 · selfEnteredThisTurn:1852 · attackedWithPower:1854 · subjectEnteredFree:1858 · enteredThisTurn:1863 · hasAura:1867 · olCrossed:1871 · underCount:1875 · opponentTurn:1877 · inExtraTurn:1879 · selfUnattackedThisTurn:1881 · firstAttackOnMe:1883 · shieldsBrokenThisTurn:1885 · playedFreeThisTurn:1887 · enteredByRevolution:1891 · usedThisTurn:1893 · chosenMatches:1895 · selfEnteredByAlt:1900 · selfHyper:1903 · selfHasWeapon:1905 · selfFirstTap:1907 · selfAttackCount:1908 · selfSealed:1913 · manaPutThisTurn:1915 · selfUntappedAtStart:1917 · firstTapThisTurn:1919

